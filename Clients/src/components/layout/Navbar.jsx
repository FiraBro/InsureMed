import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";
import { useAuthStore } from "@/stores/authStore";

export default function Navbar() {
  const { authReady, isAuthenticated, user } = useAuthStore();
  const dashboardPath =
    user?.role === "admin" ? "/admin/dashboard" : "/dashboard";

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-20 border-b border-slate-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Link
            to="/"
            className="flex items-center gap-1.5 select-none rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            <img
              src="/logo.png"
              alt="OHIMS Logo"
              className="h-20 sm:h-24 w-auto object-contain"
            />
          </Link>
        </motion.div>

        <nav
          aria-label="Main navigation"
          className="flex items-center gap-3 sm:gap-6"
        >
          {authReady && isAuthenticated ? (
            <Link
              to={dashboardPath}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Go to Dashboard <FiArrowRight size={16} aria-hidden="true" />
            </Link>
          ) : authReady ? (
            <>
              <Link
                to="/auth"
                className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                Login
              </Link>
              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/auth?mode=register"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                >
                  Register <FiArrowRight size={16} aria-hidden="true" />
                </Link>
              </motion.div>
            </>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
