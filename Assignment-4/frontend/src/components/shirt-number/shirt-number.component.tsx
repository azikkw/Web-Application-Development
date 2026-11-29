import styles from "./shirt-number.module.css";

export function ShirtNumber({ number }: { number: number }) {
  return <span className={styles.shirt}>{number}</span>;
}
