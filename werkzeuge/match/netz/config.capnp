using Workerd = import "/workerd/workerd.capnp";
const config :Workerd.Config = ( services = [ (name = "main", worker = .w) ], sockets = [ (name = "http", address = "127.0.0.1:8799", http = (), service = "main") ] );
const w :Workerd.Worker = ( modules = [ (name = "server.mjs", esModule = embed "server.mjs"), (name = "raum.mjs", esModule = embed "raum.mjs"), (name = "kern.mjs", esModule = embed "kern.mjs"), (name = "post.mjs", esModule = embed "post.mjs") ],
  compatibilityDate = "2026-12-01", durableObjectNamespaces = [ (className = "RaumObjekt", uniqueKey = "raum", preventEviction = false) ], durableObjectStorage = (inMemory = void), bindings = [ (name = "RAUM", durableObjectNamespace = "RaumObjekt") ] );
