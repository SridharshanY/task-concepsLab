import { createBrowserRouter, RouterProvider } from "react-router"
import Home from "./pages/Home"
import About from "./pages/About"
import Contact from "./pages/Contact"

const App = () => {

  const routes = createBrowserRouter([
    { path: '/', element: <Home/> },
    { path: '/about', element: <About/> },
    { path: '/contact', element: <Contact/> }
  ])

  return(
    <>
      <RouterProvider router={routes}/>
    </>
  )
}

export default App