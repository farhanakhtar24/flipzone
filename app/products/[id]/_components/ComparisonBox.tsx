"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { PAGE_ROUTES } from "@/routes";
import { Checkbox } from "@/components/ui/checkbox";
import { addProductToComparison } from "@/actions/comparison.action";
import { useActionFeedback } from "@/hooks/use-action-feedback";

type Props = {
  productId: string;
  isCompared: boolean | undefined;
};

const ComparisonBox = ({ productId, isCompared }: Props) => {
  const report = useActionFeedback();
  const [checked, setChecked] = useState(!!isCompared);

  useEffect(() => setChecked(!!isCompared), [isCompared]);

  const handleCheckBox = async (next: boolean) => {
    setChecked(next);
    const res = await addProductToComparison({ productId, isCompared: next });
    if (!report(res)) setChecked(!next);
  };

  return (
    <div className="flex items-center space-x-2">
      <Checkbox
        id="Compare"
        checked={checked}
        onCheckedChange={(value) => handleCheckBox(value === true)}
      />
      <label
        htmlFor="Compare"
        className="text-sm font-light leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
      >
        Compare
      </label>
      {checked && (
        <Link
          href={PAGE_ROUTES.COMPARE}
          className="text-sm font-medium text-primary hover:underline"
        >
          View comparison
        </Link>
      )}
    </div>
  );
};

export default ComparisonBox;
