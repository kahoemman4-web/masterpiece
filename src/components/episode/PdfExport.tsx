"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileDown, Loader2 } from "lucide-react";

interface PdfExportProps {
    workTitle: string;
    authorName: string;
    episodeTitle: string;
    episodeOrder: number;
    body: string;
}

export function PdfExport({
    workTitle,
    authorName,
    episodeTitle,
    episodeOrder,
    body,
}: PdfExportProps) {
    const [loading, setLoading] = useState(false);

    const handleExport = async () => {
        setLoading(true);

        try {
            // Dynamic import to avoid SSR issues
            const { pdf, Document, Page, Text, View, StyleSheet, Font } =
                await import("@react-pdf/renderer");

            // Register Japanese font
            Font.register({
                family: "NotoSansJP",
                fonts: [
                    {
                        src: "https://fonts.gstatic.com/s/notosansjp/v53/-F6jfjtqLzI2JPCgQBnw7HFyzSD-AsregP8VFJEk757Y0rw_qMHVdbR2L8Y9QTJ1LwkRg8K3Q.0.woff2",
                        fontWeight: 400,
                    },
                    {
                        src: "https://fonts.gstatic.com/s/notosansjp/v53/-F6jfjtqLzI2JPCgQBnw7HFyzSD-AsregP8VFJEk757Y0rw_qMHVdbR2L8Y9QTJ1LwkRg8K3Q.0.woff2",
                        fontWeight: 700,
                    },
                ],
            });

            const styles = StyleSheet.create({
                page: {
                    fontFamily: "NotoSansJP",
                    padding: 50,
                    backgroundColor: "#FFFBF2",
                },
                header: {
                    marginBottom: 30,
                    paddingBottom: 20,
                    borderBottomWidth: 1,
                    borderBottomColor: "#F5A623",
                    borderBottomStyle: "solid",
                },
                workTitle: {
                    fontSize: 18,
                    fontWeight: 700,
                    color: "#1A1A1A",
                    marginBottom: 4,
                },
                author: {
                    fontSize: 10,
                    color: "#6B7280",
                },
                episodeTitle: {
                    fontSize: 14,
                    fontWeight: 700,
                    color: "#F5A623",
                    marginTop: 10,
                },
                body: {
                    fontSize: 11,
                    lineHeight: 2,
                    color: "#1A1A1A",
                    letterSpacing: 0.5,
                },
                paragraph: {
                    marginBottom: 12,
                },
                footer: {
                    position: "absolute",
                    bottom: 30,
                    left: 50,
                    right: 50,
                    textAlign: "center",
                    fontSize: 8,
                    color: "#6B7280",
                },
            });

            const paragraphs = body.split(/\n\n+/).filter(Boolean);

            const MyDocument = (
                <Document>
                    <Page size="A4" style={styles.page}>
                        <View style={styles.header}>
                            <Text style={styles.workTitle}>{workTitle}</Text>
                            <Text style={styles.author}>{authorName}</Text>
                            <Text style={styles.episodeTitle}>
                                第{episodeOrder}話 {episodeTitle}
                            </Text>
                        </View>
                        <View>
                            {paragraphs.map((p, i) => (
                                <Text key={i} style={[styles.body, styles.paragraph]}>
                                    {p}
                                </Text>
                            ))}
                        </View>
                        <Text style={styles.footer}>
                            Masterpiece – {workTitle} – 第{episodeOrder}話 {episodeTitle}
                        </Text>
                    </Page>
                </Document>
            );

            const blob = await pdf(MyDocument).toBlob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${workTitle}_第${episodeOrder}話.pdf`;
            link.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("PDF export error:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={loading}
            className="gap-2 border-mp-border-light hover:border-mp-primary/30 hover:bg-mp-bg-warm/50"
        >
            {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
                <FileDown className="h-3.5 w-3.5" />
            )}
            PDF書き出し
        </Button>
    );
}
