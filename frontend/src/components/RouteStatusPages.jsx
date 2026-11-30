import React, { Component } from 'react'
import { Link } from 'react-router-dom'

export function RouteStatusPage({ code, title, description, homePath = '/', retry }) {
  return (
    <section className="portal-page flex min-h-[60vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-12">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">{code}</p>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">{title}</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {retry && (
            <button type="button" className="portal-primary" onClick={retry}>
              Try again
            </button>
          )}
          <Link className="portal-secondary" to={homePath}>Go to dashboard</Link>
        </div>
      </div>
    </section>
  )
}

export class AppErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <RouteStatusPage
          code="500"
          title="Something went wrong"
          description="The page could not be displayed. Reload the application and try again."
          retry={() => window.location.reload()}
        />
      )
    }

    return this.props.children
  }
}
