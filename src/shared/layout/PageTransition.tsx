import { useContext } from 'react'
import { UNSAFE_LocationContext, useLocation, useOutlet } from 'react-router'
import { FadeTransition } from '../components/FadeTransition'

export function PageTransition() {
  const location = useLocation()
  const outlet = useOutlet()
  const locationContext = useContext(UNSAFE_LocationContext)
  return <FadeTransition transitionKey={location.pathname} value={{ outlet, locationContext }}>
    {displayed => <UNSAFE_LocationContext.Provider value={displayed.locationContext}>
      <div key={displayed.locationContext.location.pathname} className={`flow-root ${/^\/home\/?$/.test(displayed.locationContext.location.pathname) ? 'pt-0' : 'pt-8 sm:pt-10'}`}>
        {displayed.outlet}
      </div>
    </UNSAFE_LocationContext.Provider>}
  </FadeTransition>
}
