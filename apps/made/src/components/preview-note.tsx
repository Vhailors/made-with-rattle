export function PreviewNote({ threatModelUrl }: { threatModelUrl: string }) {
  return (
    <p className="preview" data-testid="research-preview">
      <strong>Rattle is an unaudited research preview.</strong> Use a first proof to learn, never to trust code that
      matters. Its <a href={threatModelUrl}>threat model</a> lists what a proof rests on and the holes already known.
    </p>
  );
}
