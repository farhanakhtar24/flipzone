import { IproductWithCartStatus } from "@/interfaces/actionInterface";
import React from "react";

type Props = {
  product: IproductWithCartStatus;
};

const SpecificationTable = ({ product }: Props) => {
  let {
    brand,
    availabilityStatus,
    minimumOrderQuantity,
    returnPolicy,
    shippingInformation,
    stock,
    warrantyInformation,
    weight,
  } = product;
  const { dimensions } = product;

  // Set default values if they are null, undefined, or empty
  brand = brand ?? "";
  availabilityStatus = availabilityStatus ?? "";
  minimumOrderQuantity = minimumOrderQuantity ?? 0;
  returnPolicy = returnPolicy ?? "";
  shippingInformation = shippingInformation ?? "";
  stock = stock ?? 0;
  warrantyInformation = warrantyInformation ?? "";
  weight = weight ?? 0;

  const Specifications = [
    {
      label: "Brand",
      value: brand,
    },
    {
      label: "Availability Status",
      value: availabilityStatus,
    },
    {
      label: "Dimensions",
      value: dimensions
        ? `${dimensions.depth} × ${dimensions.height} × ${dimensions.width}`
        : "",
    },
    {
      label: "Minimum Order Quantity",
      value: minimumOrderQuantity
        ? `${minimumOrderQuantity} ${minimumOrderQuantity > 1 ? "units" : "unit"}`
        : "",
    },
    {
      label: "Return Policy",
      value: returnPolicy,
    },
    {
      label: "Shipping Information",
      value: shippingInformation,
    },
    {
      label: "Stock",
      value: `${stock} ${stock > 1 ? "units" : "unit"}`,
    },
    {
      label: "Warranty Information",
      value: warrantyInformation,
    },
    {
      label: "Weight",
      value: weight ? `${weight} kg` : "",
    },
  ];

  return (
    <div className="flex w-full flex-col divide-y rounded-xl border">
      <div className="p-5 text-xl font-medium">Specifications</div>
      {Specifications.map(({ label, value }, index) => {
        return (
          value && (
            <div
              key={index}
              className="grid grid-cols-12 gap-5 px-5 py-3.5 text-sm"
            >
              <div className="col-span-5 text-muted-foreground sm:col-span-3">
                {label}
              </div>
              <div className="col-span-7 sm:col-span-9">{value}</div>
            </div>
          )
        );
      })}
    </div>
  );
};

export default SpecificationTable;
