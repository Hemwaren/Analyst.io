import Logo from "@/components/layout/Logo";

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export default function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="w-full max-w-md animate-rise">
      <div className="mb-6 flex justify-center">
        <Logo />
      </div>
      <div className="glass-strong rounded-card-lg p-7 shadow-purple-lg sm:p-8">
        <h1 className="text-xl font-extrabold tracking-tight text-ink">{title}</h1>
        <p className="mt-1.5 text-xs leading-relaxed text-muted">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </div>
      {footer ? <div className="mt-5 text-center text-xs text-muted">{footer}</div> : null}
    </div>
  );
}
