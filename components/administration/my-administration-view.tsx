import { AdministrationDataForm } from "@/components/administration/administration-data-form";
import { AdministratorsCard } from "@/components/administration/administrators-card";
import { PaymentAccountCard } from "@/components/administration/payment-account-card";
import { FULL_HEIGHT_PAGE } from "@/components/work-screen/full-height";
import { StatusBadge } from "@/components/work-screen/status-badge";
import type { AdministrationDetail } from "@/lib/data/administrations";

export function MyAdministrationView({ administration }: { administration: AdministrationDetail }) {
  return (
    <div className={`${FULL_HEIGHT_PAGE} md:gap-6`}>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Mi Administración</h1>
        <StatusBadge isActive={administration.isActive} feminine />
      </div>

      <div className="grid gap-5 md:gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <AdministrationDataForm administration={administration} />
        <PaymentAccountCard isLinked={administration.isPaymentAccountLinked} />
      </div>

      <AdministratorsCard admins={administration.admins} />
    </div>
  );
}
