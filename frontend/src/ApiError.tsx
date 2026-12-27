import { ApiRequestError } from "./useApi";

// What this component takes in (its "props")
type Props = {
    error: unknown;
};

// Turns any error into a clear message, with the real status code visible
function ApiError({ error }: Props) {
    if (error instanceof ApiRequestError) {
        if (error.status === 400)
            return <p>Check the form: something is missing or not allowed. [400]</p>;
        if (error.status === 401) return <p>Please log in again. [401]</p>;
        if (error.status === 403)
            return <p>CLEARANCE DENIED: your role can't do this (needs {error.needs}). [403]</p>;
        if (error.status === 404) return <p>Not found. [404]</p>;

        return <p>Server error. [{error.status}]</p>;
    }
    // Errors that never reached the API, like "Login required" from Auth0
    if (error instanceof Error) return <p>{error.message}</p>;
    return <p>Something went wrong.</p>;
}

export default ApiError;
