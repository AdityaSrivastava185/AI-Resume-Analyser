import React from "react";
import { Link } from "react-router";

const Navbar = () => {
  return (
    <div className="flex flex-row items-center justify-between">
      <Link to={"/"}>
        <p className="text-2xl font-bold text-gradient">Analyse My Resume</p>
      </Link>
       <Link to={"/upload"} className="bg-foreground text-background px-4 py-2 rounded-lg w-fit">
        Upload Resume
      </Link>
    </div>
  );
};

export default Navbar;
