'use client';
import { Provider } from "react-redux";
import { persistor, store } from "@/Store/Store";
import { PersistGate } from "redux-persist/integration/react";
import BookLoader from "@/lib/BookLoader";
import {Toaster} from 'react-hot-toast'
import AuthCheck from "@/Store/Provider/AuthProvider";


function LayoutWrapper({children}: {children: React.ReactNode}) {
  return (
    <Provider store={store}>
    <PersistGate loading={<BookLoader/>} persistor={persistor}> 
        <Toaster/>
        <AuthCheck>
        {children}
        </AuthCheck>
    </PersistGate>
    </Provider>
  )
}

export default LayoutWrapper;



