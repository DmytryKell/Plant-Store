import { useStore } from "../context/StoreContext";

/* Account / store feedback message. On the account page it sits inside the
   content column; on other pages it spans the top of the page. */
export default function StatusMessage({ global = false }) {
  const { message } = useStore();
  if (global && !message.text) return null;
  const isError = message.kind === "error";
  return (
    <p
      className={`account-message${global ? " global-message" : ""}`}
      data-state={message.kind}
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      hidden={!message.text}
    >
      {message.text}
    </p>
  );
}
