import React from 'react';

import { createBrowserRouter } from "react-router";
import Dashboard from '../Components/Dashboard';


export const router = createBrowserRouter([
    {
        path: '/',
        Component: Dashboard
    }
]);