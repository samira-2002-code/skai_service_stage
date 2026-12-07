import { Outlet } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { useFavorites } from '../hooks/useFavorites'

function MainLayout() {
  const { storageError } = useFavorites()

  return (
    <div className="app-shell">
      <Header />
      {storageError && <p className="storage-alert" role="alert">{storageError}</p>}
      <main className="app-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default MainLayout