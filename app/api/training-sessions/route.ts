      return NextResponse.json({
        success: true,
        archived: true,
        alreadyArchived: true,
        recordId,
      })
    }

    const testData = await loadArchiveTest(
      admin,
      record.training_test_id
    )

    const assigned = testData.modules.flatMap(
      module => module.questions.map(q => q.id)
    )

    if (
      new Set(assigned).size !== testData.questionCount ||
      assigned.length !== testData.questionCount
    ) {
      return NextResponse.json(
        { error: 'Raspored pitanja nije ispravan.' },
        { status: 422 }
      )
    }




    // Ucitavanje svih fotografija pre arhiviranja
    const modules = await loadArchiveImages(
      admin,
      testData.modules
    )


    const buffer = await renderToBuffer(
      createElement(ArchiveTestDocument, {
        testName: testData.testName,
        modules,
      }) as any
    )

    const bytes = new Uint8Array(buffer)

    if (
      bytes.length < 100 ||
      String.fromCharCode(...bytes.slice(0, 5)) !== '%PDF-'
    ) {
      throw new Error('Generisani dokument nije ispravan PDF.')
    }

    const storagePath =
      `${record.training_session_id}/${record.id}.pdf`

    const bucket = admin.storage.from(
      'training-test-archive'
    )

    const { error: uploadError } = await bucket.upload(
      storagePath,
      bytes,
      {
        contentType: 'application/pdf',
        upsert: false,
      }
    )

    if (uploadError) {
      throw uploadError
    }

    const { data: updated, error: updateError } =
      await admin
        .from('training_session_generated_tests')
        .update({
          pdf_storage_path: storagePath,
          updated_at: new Date().toISOString(),
        })
        .eq('id', record.id)
        .is('pdf_storage_path', null)
        .select('id')
        .maybeSingle()

    if (updateError || !updated) {
      // Ne brisemo fajl automatski:
      // drugi zahtev je mozda upravo upisao putanju.
      throw new Error(
        'PDF je postavljen, ali upis arhive nije potvrđen. Potrebna je provera.'
      )
    }

    return NextResponse.json({
      success: true,
      archived: true,
      alreadyArchived: false,
      recordId: record.id,
      storagePath,
    })
  } catch (error) {
    console.error(
      'training-test-archive-pdf POST:',
      error
    )

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Greška pri arhiviranju PDF-a.',
      },
      { status: 500 }
    )
  }
}
