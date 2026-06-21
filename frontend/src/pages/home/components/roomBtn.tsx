const RoomBtn = ({ children, className = "", onClick }: any) => {
  return (
    <button
      onClick={onClick}
      className={`cursor-pointer rounded-md px-2 py-1 hover:scale-107 transition-all duration-200 ${className}`}
    >
      {children}
    </button>
  );
};

export default RoomBtn;
