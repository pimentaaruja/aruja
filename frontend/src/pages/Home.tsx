import { Card } from '@components/Card';

export function Home() {
  return (
    <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
          Welcome to AeroTrack
        </h1>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Track Flights
            </h2>
            <p className="text-gray-600">
              Monitor flights in real-time with up-to-date information.
            </p>
          </Card>

          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              View Details
            </h2>
            <p className="text-gray-600">
              Get comprehensive flight details including routes and status.
            </p>
          </Card>

          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Stay Updated
            </h2>
            <p className="text-gray-600">
              Receive notifications about flight changes and updates.
            </p>
          </Card>
        </div>

        <div className="mt-8">
          <Card>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Getting Started
            </h2>
            <p className="text-gray-600 mb-4">
              This is a mobile-first responsive application built with React,
              TypeScript, and Tailwind CSS.
            </p>
            <button className="btn-primary">
              Get Started
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
}
