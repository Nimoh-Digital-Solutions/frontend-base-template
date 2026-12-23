---
'@nimoh-digital-solutions/tast-utils': minor
---

Run error interceptors for every non-2xx response, not only for network errors. Automatic session refresh and error messages depend on this. An interceptor now gets the error the previous one threw, and the last error reaches the caller. Interceptors can leave notes for each other in `context.meta`.
