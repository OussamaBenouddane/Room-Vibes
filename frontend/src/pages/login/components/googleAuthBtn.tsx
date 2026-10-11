const GoogleAuthBtn = () => {
  return (
    <button
      className="cursor-pointer rounded-2xl bg-white flex items-center justify-center gap-2 py-2 px-4 font-bold"
      onClick={() =>
        window.open(`http://localhost:${import.meta.env.VITE_PORT}/auth/google`, "_self")
      }
    >
      <img src="/assets/google_logo.png" className="w-6 h-6 mr-2" />
      Continue with Google
    </button>
  );
};

export default GoogleAuthBtn;
