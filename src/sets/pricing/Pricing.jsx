// @ts-check
import "./pricing.css";
import Button from "../../components/button/Button.jsx";
import Card from "../../components/card/Card.jsx";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/**
 * Plans side by side, each with its price, what it includes and a button. A plan with a highlight,
 * such as "Most popular", shows it and gets the primary button.
 * @param {Omit<import("../../data/types.js").PricingSection, "type">} props
 */
export default function Pricing({ id, title, description, action, plans }) {
  return (
    <section aria-labelledby={id} data-set="pricing">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        <ul role="list">
          {plans.map(({ name, price, period, description, features, action, highlight }, i) => (
            <li key={`${name}-${i}`}>
              <Card title={name} data-highlight={highlight ? "" : undefined}>
                {highlight && <p data-badge>{highlight}</p>}
                <p data-price>
                  <span>{price}</span>
                  {period && <small> {period}</small>}
                </p>
                {description && <p>{description}</p>}
                <ul role="list">
                  {features.map((feature, j) => (
                    <li key={j}>{feature}</li>
                  ))}
                </ul>
                {action?.href && action.label && (
                  <Button href={action.href} variant={highlight ? "primary" : "secondary"}>
                    {action.label}
                  </Button>
                )}
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
