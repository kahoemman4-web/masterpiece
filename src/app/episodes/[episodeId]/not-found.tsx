export default function EpisodeNotFound() {
    return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center text-center px-4">
            <h1 className="text-6xl font-bold text-mp-primary mb-4">404</h1>
            <p className="text-lg text-mp-text mb-2">エピソードが見つかりません</p>
            <p className="text-sm text-mp-text-muted">
                このエピソードは存在しないか、削除されています。
            </p>
        </div>
    );
}
