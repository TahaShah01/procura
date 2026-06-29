// Legacy exports to prevent old pages from breaking during the rewrite
import React from "react";
import { Card } from "./card";
import { Button as NewButton } from "./button";
import { Input as NewInput } from "./input";
export * from "./alert";
export * from "./badge";
export * from "./button";
export * from "./card";
export * from "./dialog";
export * from "./dropdown-menu";
export * from "./empty-state";
export * from "./filter";
export * from "./input";
export * from "./pagination";
export * from "./search";
export * from "./skeleton";
export * from "./spinner";
export * from "./table";
export * from "./toast";

export const Modal = (props: any) => <div {...props} />;
export const QuotationStatusBadge = (props: any) => <span {...props} />;
export const VendorStatusBadge = (props: any) => <span {...props} />;
export const ConfirmDialog = (props: any) => <div {...props} />;
export const Select = (props: any) => <select {...props} />;
export const Textarea = (props: any) => <textarea {...props} />;

export const Button = React.forwardRef<HTMLButtonElement, any>((props, ref) => {
  const { loading, ...rest } = props;
  return <NewButton ref={ref} {...rest} />;
});
Button.displayName = "Button";

export const Input = React.forwardRef<HTMLInputElement, any>((props, ref) => {
  const { label, error, leftAddon, ...rest } = props;
  return (
    <div>
      {label && <label>{label}</label>}
      <NewInput ref={ref} {...rest} />
      {error && <span style={{color: 'red'}}>{error}</span>}
    </div>
  );
});
Input.displayName = "Input";

export { Card };
