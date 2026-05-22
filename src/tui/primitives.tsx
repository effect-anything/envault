/** @jsxImportSource @opentui/react */
import { TextAttributes } from "@opentui/core";
import type { ReactNode } from "react";
import { colors } from "./colors.ts";

export function TextLine(props: {
  readonly children: ReactNode;
  readonly backgroundColor?: string | undefined;
  readonly width?: number | "auto" | `${number}%`;
}) {
  return (
    <box height={1} {...(props.width === undefined ? {} : { width: props.width })}>
      <text
        wrapMode="none"
        truncate
        fg={colors.text}
        {...(props.backgroundColor === undefined ? {} : { bg: props.backgroundColor })}
      >
        {props.children}
      </text>
    </box>
  );
}

export function PlainLine(props: {
  readonly text: string;
  readonly fg?: string | undefined;
  readonly bold?: boolean | undefined;
  readonly backgroundColor?: string | undefined;
}) {
  return (
    <TextLine
      {...(props.backgroundColor === undefined ? {} : { backgroundColor: props.backgroundColor })}
    >
      <span fg={props.fg ?? colors.text} attributes={props.bold === true ? TextAttributes.BOLD : 0}>
        {props.text}
      </span>
    </TextLine>
  );
}

export function Badge(props: { readonly label: string; readonly fg?: string | undefined }) {
  return (
    <span fg={props.fg ?? colors.accent} attributes={TextAttributes.BOLD}>
      {props.label}
    </span>
  );
}

export function HintRow(props: {
  readonly items: ReadonlyArray<{ readonly key: string; readonly label: string }>;
  readonly compact?: boolean | undefined;
}) {
  return (
    <TextLine>
      {props.items.map((item, index) => (
        <span key={`${item.key}-${item.label}`}>
          {index > 0 ? <span fg={colors.dim}>{props.compact ? " " : " · "}</span> : null}
          <span fg={colors.accent} attributes={TextAttributes.BOLD}>
            {item.key}
          </span>
          <span fg={colors.muted}>{` ${item.label}`}</span>
        </span>
      ))}
    </TextLine>
  );
}

export function SectionTitle(props: {
  readonly title: string;
  readonly subtitle?: string | undefined;
  readonly fg?: string | undefined;
}) {
  return (
    <TextLine>
      <span fg={props.fg ?? colors.accent} attributes={TextAttributes.BOLD}>
        {props.title}
      </span>
      {props.subtitle !== undefined ? <span fg={colors.dim}> {props.subtitle}</span> : null}
    </TextLine>
  );
}

export function StatusBadge(props: {
  readonly label: string;
  readonly active: boolean;
  readonly activeFg?: string | undefined;
}) {
  return (
    <span fg={props.active ? (props.activeFg ?? colors.success) : colors.muted}>{props.label}</span>
  );
}

export function Panel(props: {
  readonly title: string;
  readonly focused?: boolean | undefined;
  readonly children: ReactNode;
  readonly width?: number | `${number}%` | undefined;
  readonly height?: number | `${number}%` | undefined;
}) {
  const focused = props.focused === true;
  return (
    <box
      borderStyle={focused ? "double" : "single"}
      borderColor={focused ? colors.accent : colors.line}
      backgroundColor={colors.panel}
      title={focused ? `◆ ${props.title}` : props.title}
      padding={1}
      flexDirection="column"
      gap={0}
      {...(props.width === undefined ? {} : { width: props.width })}
      {...(props.height === undefined ? {} : { height: props.height })}
    >
      {props.children}
    </box>
  );
}

export function ScrollPanel(props: {
  readonly title: string;
  readonly focused?: boolean | undefined;
  readonly children: ReactNode;
  readonly width?: number | `${number}%` | undefined;
  readonly height?: number | `${number}%` | undefined;
}) {
  const focused = props.focused === true;
  return (
    <box
      borderStyle={focused ? "double" : "single"}
      borderColor={focused ? colors.accent : colors.line}
      backgroundColor={colors.panel}
      title={focused ? `◆ ${props.title}` : props.title}
      padding={1}
      flexDirection="column"
      {...(props.width === undefined ? {} : { width: props.width })}
      {...(props.height === undefined ? {} : { height: props.height })}
    >
      <scrollbox height="100%" focused={focused} scrollY viewportCulling>
        {props.children}
      </scrollbox>
    </box>
  );
}

export function Spinner(props: { readonly label?: string | undefined }) {
  return (
    <TextLine>
      <span fg={colors.warning}>◐</span>
      <span fg={colors.muted}> {props.label ?? "loading…"}</span>
    </TextLine>
  );
}

export function EmptyState(props: {
  readonly message: string;
  readonly hint?: string | undefined;
}) {
  return (
    <box flexDirection="column" justifyContent="center" alignItems="center" height="100%">
      <PlainLine text={props.message} fg={colors.muted} />
      {props.hint !== undefined ? <PlainLine text={props.hint} fg={colors.dim} /> : null}
    </box>
  );
}

export function SeparatorLine() {
  return <box height={1} backgroundColor={colors.separator} />;
}
