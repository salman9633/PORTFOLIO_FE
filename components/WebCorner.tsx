export default function WebCorner({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={"pointer-events-none absolute " + className}>
      <path className="fill-none stroke-ink/55" strokeWidth="1.1" strokeLinecap="round"
        d="M0 0 31 9M0 0 21 21M0 0 9 31
           M10 0Q9 2 10 3Q7 4 7 7Q4 7 3 10Q2 9 0 10
           M19 0Q17 3 18 5Q13 7 13 13Q7 13 5 18Q3 17 0 19
           M30 0Q26 4 28 8Q20 11 20 20Q11 20 8 28Q4 26 0 30"/>
    </svg>
  );
}
