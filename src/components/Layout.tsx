import React from 'react'
import Navbar from './Navbar'
import Footer from './Footer'

type Props = {
    children: React.ReactNode
}

const Layout: React.FC<Props> = ({ children }) => {
    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />
            {/* spacer so page content does not sit under the fixed navbar */}
            <div className="h-16" />

            <div className="flex-1 max-w-4xl mx-auto px-4 w-full flex flex-col">
                <main className="py-5 flex-1">{children}</main>

                <Footer />
            </div>
        </div>
    )
}

export default Layout
