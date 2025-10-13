import time
import logging
from typing import Dict, Any

def analyze_with_retries(ai_client, workspace_path: str, question: str,
                         max_retries: int = 3, base_delay: int = 5) -> Dict[str, Any]:
    """
    Call ai_client.analyze_pdf() with retries on timeouts / transient network errors.
    Returns the result dict from analyze_pdf on success or the last failure dict/exception info.
    """
    last_exception = None
    timeout_keywords = [
        "timed out", "timeout", "read timed out", "connection aborted",
        "connection reset", "failed to establish a new connection",
        "max retries exceeded", "httpsconnectionpool"
    ]

    for attempt in range(1, max_retries + 1):
        logging.info(f"[RetryHelper] Starting analyze_pdf attempt {attempt}/{max_retries} for question: {question[:50]}")

        try:
            result = ai_client.analyze_pdf(workspace_path, question)

            # If analyze_pdf returns a dict with an error message — check for transient errors
            if isinstance(result, dict):
                err = result.get("error")
                if err:
                    err_lower = str(err).lower()
                    if any(k in err_lower for k in timeout_keywords):
                        if attempt < max_retries:
                            wait = base_delay * (2 ** (attempt - 1))
                            logging.warning(
                                f"analyze_pdf returned timeout-like error "
                                f"(attempt {attempt}/{max_retries}): {err}. Retrying in {wait}s..."
                            )
                            time.sleep(wait)
                            continue
                        else:
                            logging.error(f"analyze_pdf final attempt failed with timeout: {err}")
                            return result

                    # if not a timeout error, just return
                    return result

            # No error dict or success response
            return result

        except Exception as e:
            last_exception = e
            exc_msg = str(e).lower()

            if any(k in exc_msg for k in timeout_keywords):
                if attempt < max_retries:
                    wait = base_delay * (2 ** (attempt - 1))
                    logging.warning(
                        f"analyze_pdf exception looks like a timeout "
                        f"(attempt {attempt}/{max_retries}): {e}. Retrying in {wait}s..."
                    )
                    time.sleep(wait)
                    continue

            # Non-timeout or no retries left
            logging.error(f"analyze_pdf failed (attempt {attempt}/{max_retries}): {e}")
            return {
                "success": False,
                "error": str(e),
                "question": question,
                "pdf_path": workspace_path,
                "timing": {}
            }

    if last_exception:
        return {"success": False, "error": str(last_exception),
                "question": question, "pdf_path": workspace_path}

    return {"success": False, "error": "Unknown retry failure",
            "question": question, "pdf_path": workspace_path}
