-- The existing application owns authentication. Never expose these tables
-- (including password hashes, sessions and private records) via the Data API.
DO $$
DECLARE table_name text; role_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'application_history','applications','appointments','audit_logs','contacts',
    'content','content_revisions','donations','media','notifications','payment_orders',
    'payment_transactions','permissions','rate_limits','receipts','registration_requests',
    'role_permissions','roles','sessions','settings','store_checkouts','store_items',
    'store_orders','tokens','user_roles','users','webhook_events'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('REVOKE ALL ON public.%I FROM PUBLIC', table_name);
    FOREACH role_name IN ARRAY ARRAY['anon','authenticated'] LOOP
      IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname=role_name) THEN
        EXECUTE format('REVOKE ALL ON public.%I FROM %I', table_name, role_name);
      END IF;
    END LOOP;
  END LOOP;
END $$;

CREATE FUNCTION public.wbf_account_identity() RETURNS trigger
LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
  IF TG_OP='UPDATE' AND NEW.account_type IS DISTINCT FROM OLD.account_type THEN
    RAISE EXCEPTION 'Account base type cannot be changed';
  END IF;
  IF NEW.account_type NOT IN ('student','employee','admin')
    OR (NEW.account_type='employee' AND (NEW.employee_id IS NULL OR NEW.employee_id NOT LIKE 'WBF-%'))
    OR (NEW.account_type!='employee' AND NEW.employee_id IS NOT NULL) THEN
    RAISE EXCEPTION 'Invalid account identity';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER account_identity BEFORE INSERT OR UPDATE OF account_type,employee_id ON public.users
FOR EACH ROW EXECUTE FUNCTION public.wbf_account_identity();

CREATE FUNCTION public.wbf_account_role() RETURNS trigger
LANGUAGE plpgsql SET search_path=public AS $$
DECLARE kind text;
BEGIN
  IF TG_OP='DELETE' THEN
    IF OLD.role_id='student' AND EXISTS(SELECT 1 FROM users WHERE id=OLD.user_id AND account_type='student') THEN
      RAISE EXCEPTION 'Student base role cannot be removed';
    END IF;
    RETURN OLD;
  END IF;
  SELECT account_type INTO kind FROM users WHERE id=NEW.user_id;
  IF (kind='student' AND NEW.role_id NOT IN ('student','member','volunteer','internship','apprenticeship'))
    OR (kind='employee' AND NEW.role_id NOT IN ('store_employee','staff','editor','donation_manager','volunteer_manager'))
    OR (kind='admin' AND NEW.role_id!='admin') THEN
    RAISE EXCEPTION 'Role does not match permanent account type';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER account_role_valid BEFORE INSERT ON public.user_roles
FOR EACH ROW EXECUTE FUNCTION public.wbf_account_role();
CREATE TRIGGER student_role_permanent BEFORE DELETE ON public.user_roles
FOR EACH ROW EXECUTE FUNCTION public.wbf_account_role();

CREATE FUNCTION public.wbf_reserve_stock() RETURNS trigger
LANGUAGE plpgsql SET search_path=public AS $$
DECLARE product jsonb; available bigint;
BEGIN
  IF (SELECT status FROM store_orders WHERE id=NEW.order_id)='payment_pending' THEN
    SELECT data::jsonb INTO product FROM content WHERE id=NEW.product_id FOR UPDATE;
    IF jsonb_typeof(product->'stock')='number' AND product->>'stock' ~ '^-?[0-9]+$' THEN
      available := (product->>'stock')::bigint;
      IF available < NEW.quantity THEN RAISE EXCEPTION 'Insufficient product stock'; END IF;
      UPDATE content SET data=jsonb_set(product,'{stock}',to_jsonb(available-NEW.quantity))::text WHERE id=NEW.product_id;
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER store_reserve_stock BEFORE INSERT ON public.store_items
FOR EACH ROW EXECUTE FUNCTION public.wbf_reserve_stock();

CREATE FUNCTION public.wbf_change_stock() RETURNS trigger
LANGUAGE plpgsql SET search_path=public AS $$
DECLARE item record; available bigint; delta integer;
BEGIN
  IF OLD.status='payment_pending' AND NEW.status IN ('cancelled','expired') THEN delta := 1;
  ELSIF NEW.status='paid' AND OLD.status IN ('cancelled','expired') THEN delta := -1;
  ELSE RETURN NEW;
  END IF;
  -- Lock products in a stable order before checking or changing availability.
  FOR item IN
    SELECT c.id,c.data::jsonb AS product,
      (SELECT SUM(i.quantity) FROM store_items i WHERE i.order_id=NEW.id AND i.product_id=c.id) AS quantity
    FROM content c WHERE c.id IN (SELECT product_id FROM store_items WHERE order_id=NEW.id)
    ORDER BY c.id FOR UPDATE OF c
  LOOP
    IF jsonb_typeof(item.product->'stock')='number' AND item.product->>'stock' ~ '^-?[0-9]+$' THEN
      available := (item.product->>'stock')::bigint;
      IF delta=-1 AND available < item.quantity THEN RAISE EXCEPTION 'Insufficient product stock'; END IF;
      UPDATE content SET data=jsonb_set(item.product,'{stock}',to_jsonb(available+delta*item.quantity))::text WHERE id=item.id;
    END IF;
  END LOOP;
  RETURN NEW;
END $$;
CREATE TRIGGER store_change_stock BEFORE UPDATE OF status ON public.store_orders
FOR EACH ROW EXECUTE FUNCTION public.wbf_change_stock();

REVOKE ALL ON FUNCTION public.wbf_account_identity(), public.wbf_account_role(),
  public.wbf_reserve_stock(), public.wbf_change_stock() FROM PUBLIC;
