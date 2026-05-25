import { Link } from 'react-router-dom';

interface Props {
  showBack?: boolean;
}

export default function Header({ showBack }: Props) {
  return (
    <header className="border-b border-gray-100 bg-white">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2 text-lg font-medium text-text-main hover:text-primary transition-colors">
          <span className="text-xl">🗺️</span>
          <span>旅行攻略</span>
        </Link>
        {showBack && (
          <Link
            to="/"
            className="text-sm text-text-secondary hover:text-primary transition-colors"
          >
            ← 重新规划
          </Link>
        )}
      </div>
    </header>
  );
}
