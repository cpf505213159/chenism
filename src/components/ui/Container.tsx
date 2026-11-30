import { cn } from '@/lib/utils/format';

export function Container({
  children,
  className,
  size = 'default',
}: {
  children: React.ReactNode;
  className?: string;
  size?: 'default' | 'wide' | 'narrow';
}) {
  const width =
    size === 'wide' ? 'max-w-[1200px]' : size === 'narrow' ? 'max-w-[720px]' : 'max-w-[1080px]';
  return (
    <div className={cn('mx-auto w-full px-5 sm:px-10', width, className)}>{children}</div>
  );
}

export function Section({
  children,
  className,
  id,
  label,
  title,
  description,
  action,
}: {
  children?: React.ReactNode;
  className?: string;
  id?: string;
  label?: string;
  title?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <section id={id} className={cn('py-14 sm:py-20', className)}>
      <Container>
        {(label || title) && (
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-t-2 border-ink pt-5">
            <div>
              {label && <p className="kicker mb-2.5 text-accent">{label}</p>}
              {title && (
                <h2 className="font-editorial text-[1.5rem] font-semibold leading-[1.24] tracking-[-0.015em] text-ink sm:text-[1.8rem]">
                  {title}
                </h2>
              )}
              {description && (
                <p className="mt-3 max-w-[60ch] text-[0.94rem] leading-[1.78] text-muted">
                  {description}
                </p>
              )}
            </div>
            {action}
          </div>
        )}
        {children}
      </Container>
    </section>
  );
}
