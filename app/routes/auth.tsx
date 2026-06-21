import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { usePuterStore } from "~/lib/puter";

export const meta = () => [
  { title: "Analyse My Resume | Auth" },
  { name: "description", content: "Log in your account" },
];

const Auth = () => {
  const { isLoading, auth } = usePuterStore();
  const location = useLocation();
  const next = location.search.split('next=')[1];
  const navigate = useNavigate()
  useEffect(() => {
    if(auth.isAuthenticated) navigate(next)
  },[auth.isAuthenticated])
  return (
    <main className="bg-[url('/images/bg-main.svg')] bg-cover min-screen flex items-center justify-center">
      <div className="gradient-border shadow-lg ">
        <section className="flex flex-col gap-8 bg-white rounded-2xl p-10">
          <div className="flex flex-col items-center gap-2 text-center">
            <h1>Welcome</h1>
            <h2>Log in to your account</h2>
          </div>
          <div>
            {isLoading ? (
              <button className="auth-button animate-pilse">
                <p>signing you in ....</p>
              </button>
            ) : (
              <>
                {auth.isAuthenticated ? (
                  <button className="auth-button" onClick={auth.signOut}>
                    Log Out
                  </button>
                ) : (
                  <button className="auth-button" onClick={auth.signIn}>
                    <p>Log in</p>
                  </button>
                )}
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};

export default Auth;
