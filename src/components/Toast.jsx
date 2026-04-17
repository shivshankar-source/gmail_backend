export default function Toast({ message }) {
  return (
    <div className="toast-wrap">
      <div className="toast">{message}</div>
    </div>
  );
}
