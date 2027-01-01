import { Check, Crown, Leaf, ShieldCheck, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { useCopy } from "./ritual-provider";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogHeader } from "./ui/dialog";
export function MembershipView() {
  const { t } = useCopy();
  const [checkout, setCheckout] = useState(false);
  return (
    <>
      <section className="page-heading">
        <div className="eyebrow">
          <Crown size={16} />
          {t.membership}
        </div>
        <h1>{t.membershipTitle}</h1>
        <p>{t.membershipSub}</p>
      </section>
      <div className="pricing-grid">
        <section className="price-card">
          <Leaf size={29} strokeWidth={1.4} />
          <h2>{t.free}</h2>
          <p>{t.freeDescription}</p>
          <div className="price">{t.freePrice}</div>
          <ul>
            {t.freeFeatures.map((f) => (
              <li key={f}>
                <Check size={19} />
                {f}
              </li>
            ))}
          </ul>
          <div className="current-plan">
            {t.currentPlan}
            <Check size={20} />
          </div>
        </section>
        <section className="price-card monthly-card">
          <Crown size={29} strokeWidth={1.4} />
          <h2>{t.monthly}</h2>
          <p>{t.monthlyDescription}</p>
          <div className="price">
            <strong className="price-amount">{t.monthlyPrice}</strong>
            <span>{t.perMonth}</span>
          </div>
          <ul>
            {t.annualFeatures.map((f) => (
              <li key={f}>
                <Check size={19} />
                {f}
              </li>
            ))}
          </ul>
          <a
            href="#checkout-placeholder"
            className="primary-button"
            onClick={() => setCheckout(true)}
          >
            {t.explore}
            <ArrowUpRight size={20} />
          </a>
        </section>
        <section className="price-card annual-card">
          <div className="eyebrow best-value">
            <Crown size={16} />
            {t.bestValue}
          </div>
          <h2>{t.annual}</h2>
          <p>{t.annualDescription}</p>
          <div className="price">
            <strong className="price-amount">{t.annualPrice}</strong>
            <span>{t.perYear}</span>
          </div>
          <div className="annual-savings">
            <span>
              <Check size={17} />
              {t.annualSavings}
            </span>
            <p>{t.annualSavingsDetail}</p>
          </div>
          <ul>
            {t.annualFeatures.map((f) => (
              <li key={f}>
                <Check size={19} />
                {f}
              </li>
            ))}
          </ul>
          <a href="#checkout-placeholder" className="gold-button" onClick={() => setCheckout(true)}>
            {t.explore}
            <ArrowUpRight size={20} />
          </a>
        </section>
      </div>
      <blockquote className="value-reflection">“{t.valueReflection}”</blockquote>
      <section className="surface about-card">
        <Leaf size={27} strokeWidth={1.4} />
        <h2>{t.about}</h2>
        <p>{t.disclaimer}</p>
      </section>
      <section className="surface about-card">
        <ShieldCheck size={27} strokeWidth={1.4} />
        <h2>{t.dataTitle}</h2>
        <p>{t.dataDescription}</p>
      </section>
      <Dialog open={checkout} onOpenChange={setCheckout}>
        <DialogContent className="membership-dialog" closeLabel={t.close}>
          <DialogHeader>
            <DialogTitle>{t.checkoutTitle}</DialogTitle>
            <DialogDescription>{t.checkoutDescription}</DialogDescription>
          </DialogHeader>
          <button className="primary-button" onClick={() => setCheckout(false)}>
            {t.close}
          </button>
        </DialogContent>
      </Dialog>
    </>
  );
}
