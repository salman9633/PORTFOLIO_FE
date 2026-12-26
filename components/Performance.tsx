import { motion } from "framer-motion";
import type { pixelMindResults } from "@/lib/data";

export default function Performance({ results, open }: { results: typeof pixelMindResults; open: boolean }) {
  return (
    <div className="mb-6" inert={!open}>
      <h4 className="font-mono text-xs uppercase tracking-widest text-muted">API response times · approximate</h4>
      <dl className="mt-3 grid gap-3 compact:grid-cols-3">
        {results.api.map(([label, before, after], index) => (
          <motion.div key={label} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: .25 }} transition={{ duration: .4, delay: index * .08 }} className="rounded-lg border border-line bg-page/60 px-4 py-3">
            <dt className="text-sm font-semibold">{label}</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-x-2 font-mono text-sm">
              <span className="text-muted"><span className="sr-only">Before </span>{before}</span>
              <span aria-hidden="true" className="text-accent">→</span>
              <span className="text-ink"><span className="sr-only">After </span>{after}</span>
            </dd>
          </motion.div>
        ))}
      </dl>
      <div className="mt-2 text-xs text-muted">Report timings vary by report type.</div>
      <details className="mt-4">
        <summary className="text-sm font-semibold text-ink hover:text-accent">MongoDB performance details</summary>
        <table className="mt-3 w-full table-fixed [overflow-wrap:anywhere] text-left text-xs tabular-nums compact:text-sm [&_td]:py-3 [&_th]:py-2 [&_tr]:border-b [&_tr]:border-line [&_td]:pr-1">
          <caption className="pb-2 text-left text-muted">Approximate figures for representative workloads</caption>
          <thead><tr><th className="w-[34%]">Metric</th><th>Before</th><th>After</th><th>Drop</th></tr></thead>
          <tbody>{results.database.map(([metric,before,after,reduction])=>(
            <tr key={metric}><th scope="row" className="pr-2 font-medium">{metric}</th>
              <td className="text-muted">{before}</td><td>{after}</td><td className="font-semibold text-ink">{reduction}</td>
            </tr>
          ))}</tbody>
        </table>
      </details>
    </div>
  );
}
