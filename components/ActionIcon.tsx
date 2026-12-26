type ActionIconProps = {
  action: "calendar" | "projects";
  horizontal?: boolean;
  className: string;
};

export default function ActionIcon({ action, horizontal, className }: ActionIconProps) {
  const arrow = horizontal ? "M3 12h18m-8-8 8 8-8 8"
    : action === "projects" ? "M5 5l14 14M5 19h14V5" : "M5 19 19 5M5 5h14v14";

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={arrow} className="origin-center transition duration-350 ease-in-out group-hover:scale-75 group-hover:opacity-0 group-focus-visible:scale-75 group-focus-visible:opacity-0"/>
      <g className="origin-center scale-75 opacity-0 transition duration-350 ease-in-out group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100">
        {action === "calendar" ? <>
          <rect x="3" y="5" width="18" height="16" rx="2"/>
          <path d="M7 3v4m10-4v4M3 10h18m-13 5 2.5 2.5L16 13"/>
        </> : <>
          <path d="M2 7a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z"/>
          <path d="m9 12-2 2 2 2m6-4 2 2-2 2"/>
        </>}
      </g>
    </svg>
  );
}
