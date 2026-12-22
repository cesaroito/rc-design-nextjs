"use client";

import { Component, type ReactNode } from "react";

interface SceneBoundaryProps {
  onError: () => void;
  children: ReactNode;
}

// Se o aparelho não conseguir abrir o WebGL, a página segue com a imagem estática.
export class SceneBoundary extends Component<SceneBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
