// Dependency injection belongs to test bundles, never the production runtime.
export function testEnvironment(globalName) {
  return {
    name: "test-server-environment",
    setup(b) {
      b.onResolve({ filter: /^\.\/env$/ }, () => ({
        path: "env",
        namespace: "test-env",
      }));
      b.onResolve({ filter: /^\.\.\/\.\.\/db$/ }, () => ({
        path: "db",
        namespace: "test-env",
      }));
      b.onResolve({ filter: /^\.\/storage$/ }, () => ({
        path: "storage",
        namespace: "test-env",
      }));
      b.onLoad({ filter: /.*/, namespace: "test-env" }, ({ path }) => ({
        contents:
          `const env=globalThis.${globalName};` +
          (path === "env"
            ? "export const config=env;"
            : path === "db"
              ? "export const getDb=()=>env.DB;"
              : "export const storage=()=>env.BUCKET;"),
        loader: "js",
      }));
    },
  };
}
