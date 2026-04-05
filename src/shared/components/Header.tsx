import dayjs from "dayjs";

const Header = () => {
  const today = dayjs().format("dddd, D MMM");

  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
          {today}
        </p>
        <h1 className="mt-1 text-4xl font-bold" style={{ color: "var(--text-primary)" }}>
          Core
        </h1>
      </div>
      <img
        src="https://i.pravatar.cc/80"
        alt="profile"
        className="h-12 w-12 rounded-full"
        style={{ border: "1px solid var(--separator)" }}
      />
    </div>
  );
};

export default Header;
