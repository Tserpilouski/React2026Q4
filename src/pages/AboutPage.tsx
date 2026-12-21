import { AUTHOR } from "../author";

export function AboutPage() {
    return (
        <article>
            <h1>About</h1>
            <p>
                Made by {AUTHOR.name} (
                <a href={`https://github.com/${AUTHOR.github}`}>GitHub</a>).
            </p>
            <p>
                A character catalog built as a task of the{" "}
                <a href="https://rs.school/courses/reactjs">
                    RS School React course
                </a>
                .
            </p>
        </article>
    );
}
