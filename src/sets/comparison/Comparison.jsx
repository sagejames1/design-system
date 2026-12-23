// @ts-check
import "./comparison.css";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/**
 * A table that compares options, such as plans, feature by feature. Each row names a feature and
 * gives one value per column, as text, such as "Yes", "No" or "Up to 10". Below 640px each row
 * stacks, and each value shows its column name in place of the header row. Explicit roles keep it a
 * table for screen readers, because changing a table's display removes its semantics in some browsers.
 * @param {Omit<import("../../data/types.js").ComparisonSection, "type">} props
 */
export default function Comparison({ id, title, description, action, feature = "Feature", columns, rows }) {
  return (
    <section aria-labelledby={id} data-set="comparison">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        <table role="table" aria-labelledby={id}>
          <thead>
            <tr role="row">
              <th role="columnheader" scope="col">
                {feature}
              </th>
              {columns.map((column, i) => (
                <th key={i} role="columnheader" scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, values }, i) => (
              <tr key={i} role="row">
                <th role="rowheader" scope="row">
                  {label}
                </th>
                {columns.map((column, j) => (
                  // The rule takes <td> for a grid cell; in a table its role is cell, kept for the stacked layout
                  // eslint-disable-next-line jsx-a11y/no-interactive-element-to-noninteractive-role
                  <td key={j} role="cell" data-label={column}>
                    {values[j] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
