import Link from "next/link";

import BackButton from "./components/BackButton";
import { RecoveryScreen } from "./components/RecoveryScreen";

export default function NotFound(): React.JSX.Element {
  return (
    <RecoveryScreen
      code="404"
      title="Страница не найдена"
      description="Вернитесь на главную, чтобы посмотреть проекты или связаться со мной."
    >
      <Link href="/">На главную</Link>
      <BackButton />
    </RecoveryScreen>
  );
}
