import { Outlet } from 'react-router-dom';

export function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto">
          <nav className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <h1 className="text-xl sm:text-2xl font-bold text-primary-600">
                AeroTrack
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <a
                href="/"
                className="text-sm sm:text-base text-gray-700 hover:text-primary-600 transition-colors"
              >
                Home
              </a>
              <a
                href="/about"
                className="text-sm sm:text-base text-gray-700 hover:text-primary-600 transition-colors"
              >
                About
              </a>
            </div>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-gray-100 border-t border-gray-200">
        <div className="container mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-600">
            &copy; {new Date().getFullYear()} AeroTrack. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
