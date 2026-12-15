import Link from "next/link";

export default function NotFound() {
  return <div className="wrap empty"><h1>Page not found</h1><Link className="inline" href="/">Return to the library</Link></div>;
}
