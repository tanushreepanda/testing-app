import { render } from "preact";

export default async () => {
  render(<Extension />, document.body);

  function Extension() {
    return (
      <s-stack>
        <s-heading>My Product Block</s-heading>

        <s-text>
          Hello from Admin Block Extension
        </s-text>

        <s-button>
          Click Me
        </s-button>
      </s-stack>
    );
  }
};