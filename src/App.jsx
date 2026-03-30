
import { RouterProvider } from 'react-router-dom'
import './App.css'
import { ContextProvider } from './contexts/ContextProvider'
import router from "./router/router"

function App() {
  return (
    <>
      <div>
        <ContextProvider>
          <RouterProvider router={router}/>
        </ContextProvider>
      </div>
    </>
  )
}

export default App
