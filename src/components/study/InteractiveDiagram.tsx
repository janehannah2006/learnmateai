import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { useState } from 'react';
import type { DiagramModel, DiagramNode } from '../../types/study';

interface InteractiveDiagramProps {
  diagram: DiagramModel;
  compact?: boolean;
}

const NODE_WIDTH = 178;
const NODE_HEIGHT = 68;
const COL_SPACING = 228;
const ROW_SPACING = 110;
const PAD_X = 36;
const PAD_Y = 36;

function getNodePos(node: DiagramNode) {
  return {
    x: PAD_X + node.column * COL_SPACING,
    y: PAD_Y + node.row * ROW_SPACING,
  };
}

const TONE_STYLES: Record<
  DiagramNode['tone'],
  { fill: string; stroke: string; activeStroke: string; title: string; sub: string }
> = {
  lavender: {
    fill: '#F5F2FF',
    stroke: '#CEC4FA',
    activeStroke: '#5B4BE7',
    title: '#2E227A',
    sub: '#6458B2',
  },
  blue: {
    fill: '#EFF6FF',
    stroke: '#BCD7FD',
    activeStroke: '#2563EB',
    title: '#1E3A7A',
    sub: '#456AB0',
  },
  slate: {
    fill: '#F8FAFC',
    stroke: '#D2DAE8',
    activeStroke: '#475569',
    title: '#1E293B',
    sub: '#5B687E',
  },
  emerald: {
    fill: '#ECFDF5',
    stroke: '#A7E8CC',
    activeStroke: '#0F766E',
    title: '#115E59',
    sub: '#2D7D74',
  },
};

export function InteractiveDiagram({ diagram, compact = false }: InteractiveDiagramProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(diagram.nodes[0]?.id ?? '');
  const [zoom, setZoom] = useState<number>(1);

  const maxCol = Math.max(...diagram.nodes.map((n) => n.column), 0);
  const maxRow = Math.max(...diagram.nodes.map((n) => n.row), 0);
  const svgWidth = PAD_X * 2 + maxCol * COL_SPACING + NODE_WIDTH;
  const svgHeight = PAD_Y * 2 + maxRow * ROW_SPACING + NODE_HEIGHT;

  const nodeMap = new Map(diagram.nodes.map((n) => [n.id, n]));
  const selectedNode = nodeMap.get(selectedNodeId) ?? diagram.nodes[0];

  return (
    <div className="rounded-xl border border-[#E4E7F2] bg-white overflow-hidden">
      {/* Diagram Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-[#EEF0F7] bg-[#FAFBFF]">
        <div>
          <p className="text-[12px] font-medium text-[#6B7590]">
            {diagram.figureNumber} · {diagram.type === 'block-diagram' ? 'Block Diagram' : 'Process Flowchart'}
          </p>
          <h4 className="mt-0.5 font-display text-[15px] font-semibold text-[#1A1F36]">
            {diagram.title}
          </h4>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
            aria-label="Zoom out diagram"
            className="p-2 rounded-lg border border-[#E3E6F0] bg-white text-[#4E5874] hover:text-[#1A1F36] hover:bg-[#F5F7FC] transition-colors"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="px-2 text-[12px] font-mono tabular-nums text-[#5D6782]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.3, Number((z + 0.15).toFixed(2))))}
            aria-label="Zoom in diagram"
            className="p-2 rounded-lg border border-[#E3E6F0] bg-white text-[#4E5874] hover:text-[#1A1F36] hover:bg-[#F5F7FC] transition-colors"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setSelectedNodeId(diagram.nodes[0]?.id ?? '');
            }}
            aria-label="Reset diagram view"
            className="p-2 rounded-lg border border-[#E3E6F0] bg-white text-[#4E5874] hover:text-[#1A1F36] hover:bg-[#F5F7FC] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive SVG Canvas */}
      <div
        className={`overflow-x-auto bg-[radial-gradient(#DDE2F0_1px,transparent_1px)] [background-size:20px_20px] ${
          compact ? 'py-5 px-4' : 'py-8 px-6'
        }`}
      >
        <div
          className="mx-auto transition-transform duration-150 origin-top-left"
          style={{
            width: `${svgWidth * zoom}px`,
            minWidth: `${svgWidth * zoom}px`,
          }}
        >
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            width={svgWidth * zoom}
            height={svgHeight * zoom}
            role="img"
            aria-label={diagram.title}
            className="block"
          >
            <defs>
              <marker
                id={`arrow-${diagram.id}`}
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M 0 1 L 7 4 L 0 7 z" fill="#8C97B5" />
              </marker>
              <marker
                id={`arrow-active-${diagram.id}`}
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M 0 1 L 7 4 L 0 7 z" fill="#5B4BE7" />
              </marker>
            </defs>

            {/* Edges */}
            {diagram.edges.map((edge, index) => {
              const source = nodeMap.get(edge.from);
              const target = nodeMap.get(edge.to);
              if (!source || !target) return null;

              const sPos = getNodePos(source);
              const tPos = getNodePos(target);

              const sameCol = source.column === target.column;
              let x1 = sPos.x + NODE_WIDTH;
              let y1 = sPos.y + NODE_HEIGHT / 2;
              let x2 = tPos.x;
              let y2 = tPos.y + NODE_HEIGHT / 2;

              if (sameCol) {
                x1 = sPos.x + NODE_WIDTH / 2;
                y1 = tPos.y > sPos.y ? sPos.y + NODE_HEIGHT : sPos.y;
                x2 = tPos.x + NODE_WIDTH / 2;
                y2 = tPos.y > sPos.y ? tPos.y : tPos.y + NODE_HEIGHT;
              }

              const midX = (x1 + x2) / 2;
              const midY = (y1 + y2) / 2;
              const pathD = sameCol
                ? `M ${x1} ${y1} L ${x2} ${y2}`
                : `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;

              const isConnected =
                edge.from === selectedNodeId || edge.to === selectedNodeId;

              return (
                <g key={`${edge.from}-${edge.to}-${index}`}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={isConnected ? '#5B4BE7' : '#A9B3CC'}
                    strokeWidth={isConnected ? 2.2 : 1.5}
                    markerEnd={
                      isConnected
                        ? `url(#arrow-active-${diagram.id})`
                        : `url(#arrow-${diagram.id})`
                    }
                  />
                  {edge.label && (
                    <g transform={`translate(${midX}, ${midY - 8})`}>
                      <rect
                        x={-34}
                        y={-10}
                        width={68}
                        height={18}
                        rx={4}
                        fill="#FFFFFF"
                        stroke={isConnected ? '#CFC7FA' : '#E6E9F2'}
                        strokeWidth={1}
                      />
                      <text
                        x={0}
                        y={2}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight={isConnected ? '600' : '500'}
                        fill={isConnected ? '#4938C9' : '#5D6782'}
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Nodes */}
            {diagram.nodes.map((node) => {
              const { x, y } = getNodePos(node);
              const style = TONE_STYLES[node.tone];
              const isSelected = node.id === selectedNodeId;

              return (
                <g
                  key={node.id}
                  transform={`translate(${x}, ${y})`}
                  onClick={() => setSelectedNodeId(node.id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedNodeId(node.id);
                    }
                  }}
                >
                  <rect
                    x={0}
                    y={0}
                    width={NODE_WIDTH}
                    height={NODE_HEIGHT}
                    rx={10}
                    fill={style.fill}
                    stroke={isSelected ? style.activeStroke : style.stroke}
                    strokeWidth={isSelected ? 2.2 : 1.25}
                  />
                  <text
                    x={NODE_WIDTH / 2}
                    y={28}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="600"
                    fill={style.title}
                  >
                    {node.label}
                  </text>
                  <text
                    x={NODE_WIDTH / 2}
                    y={48}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="500"
                    fill={style.sub}
                  >
                    {node.sublabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Selected Node Concept Callout & Caption */}
      <div className="px-5 py-4 border-t border-[#EEF0F7] bg-[#FBFCFF] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        {selectedNode ? (
          <div className="max-w-2xl">
            <p className="text-[12px] font-medium text-[#5B4BE7]">
              Selected component · {selectedNode.label} ({selectedNode.sublabel})
            </p>
            <p className="mt-1 text-[14px] leading-relaxed text-[#3F4863]">
              {selectedNode.description}
            </p>
          </div>
        ) : null}

        <p className="text-[12px] leading-relaxed text-[#717B96] sm:text-right sm:max-w-xs shrink-0">
          Click any diagram node to inspect its role. {diagram.caption}
        </p>
      </div>
    </div>
  );
}
