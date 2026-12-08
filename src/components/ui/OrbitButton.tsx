import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowRight } from "lucide-react";

interface OrbitButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode;
  icon?: ReactNode;
}

/**
 * VAULT: components-vault/05-botao-borda-orbital
 * Botão em pílula com uma luz que orbita a borda (conic-gradient animado via @property)
 * e o mesmo brilho desfocado atrás. Paleta Dark Tech: azul elétrico.
 * Estilos em globals.css (.orbit-btn). Sem JS.
 */
export function OrbitButton({ children, icon, className = "", ...rest }: OrbitButtonProps) {
  return (
    <a className={`orbit-btn ${className}`} {...rest}>
      <span>{children}</span>
      <span className="orbit-btn__icon" aria-hidden="true">
        {icon ?? <ArrowRight size={15} strokeWidth={2.4} />}
      </span>
    </a>
  );
}

interface OrbitActionButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  children: ReactNode;
  icon?: ReactNode;
}

/** Mesma pílula orbital, como <button> para ações na página (ex.: copiar e-mail). */
export function OrbitActionButton({ children, icon, className = "", ...rest }: OrbitActionButtonProps) {
  return (
    <button type="button" className={`orbit-btn ${className}`} {...rest}>
      <span>{children}</span>
      <span className="orbit-btn__icon" aria-hidden="true">
        {icon ?? <ArrowRight size={15} strokeWidth={2.4} />}
      </span>
    </button>
  );
}
