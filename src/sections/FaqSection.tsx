import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { faqs } from "@/data/content";

export function FaqSection() {
  return (
    <section id="faq" className="border-t border-slate-200 bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">FAQ</div>
          <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Questions retailers ask us
          </h2>
          <p className="mt-3 text-base text-slate-600">Everything you need to know before starting your counter.</p>
        </div>

        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((faq, idx) => (
            <AccordionItem
              key={faq.q}
              value={`faq-${idx}`}
              className="rounded-2xl border border-slate-200 bg-slate-50/50 px-5 data-[state=open]:border-blue-200 data-[state=open]:bg-blue-50/30"
            >
              <AccordionTrigger className="cursor-pointer py-4 text-left text-base font-semibold text-slate-900 hover:no-underline">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-sm leading-7 text-slate-600">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
