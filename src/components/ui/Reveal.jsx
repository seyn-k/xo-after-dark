import { motion } from 'framer-motion';

const ease = [0.16, 1, 0.3, 1];

/** Heading whose lines rise out of the dark one after another. */
export function RevealLines({ as = 'h2', lines, className = '', ...rest }) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      aria-label={lines.join(' ')}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.3 }}
      transition={{ staggerChildren: 0.12 }}
      {...rest}
    >
      {lines.map((line) => (
        <span key={line} aria-hidden="true" className="-my-[0.06em] block overflow-hidden py-[0.06em]">
          <motion.span
            className="block"
            variants={{ hidden: { y: '105%', opacity: 0 }, shown: { y: 0, opacity: 1 } }}
            transition={{ duration: 1.2, ease }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

export function FadeUp({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 1.1, ease, delay }}
    >
      {children}
    </motion.div>
  );
}
