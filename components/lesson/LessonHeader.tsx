type Props = {
  number: string;
  minutes: number;
  difficulty: string;
  hot: boolean;
  lab: boolean;
};

export function LessonHeader({ number, minutes, difficulty, hot, lab }: Props) {
  return (
    <ul className="m-0 mb-4 flex list-none flex-wrap items-center gap-x-4 gap-y-1 p-0 text-sm text-fd-muted-foreground">
      <li>Lesson {number}</li>
      <li>{minutes} min</li>
      <li className="capitalize">{difficulty}</li>
      {hot ? (
        <li className="text-fd-primary">
          <span aria-hidden="true">🔥</span> Often asked in interviews
        </li>
      ) : null}
      {lab ? (
        <li>
          <span aria-hidden="true">🛠️</span> Hands-on lab
        </li>
      ) : null}
    </ul>
  );
}
