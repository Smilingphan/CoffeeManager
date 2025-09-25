import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

export const useAction = () => {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const action = ({ fn, onSuccess, onError }, ...args) => {
    startTransition(() => {
      fn(...args)
        .then((res) => {
          // Chuẩn hóa response
          const ok = res?.ok ?? false;
          const message = res?.message ?? "Có lỗi xảy ra";
          const status = res?.status ?? 500;
          const data = res?.data ?? null;

          if (ok) {
            onSuccess?.(data);
            toast.success(message);
          } else {
            onError?.(new Error(message));
            toast.error(message);
            if (status === 401) {
              router.replace("/");
            }
          }
        })
        .catch((error) => {
          // Error từ server hoặc fetch
          console.error("👉 useAction error:", error);
          onError?.(error instanceof Error ? error : new Error("Lỗi hệ thống"));
          toast.error("Lỗi hệ thống, vui lòng thử lại sau");
        });
    });
  };

  return { isPending, action };
};
