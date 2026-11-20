
void BitBtn1Click(int param_1)

{
  char cVar1;
  int *in_FS_OFFSET;
  bool bVar2;
  undefined4 *puVar3;
  undefined *puVar4;
  int iStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  puStack_20 = &UNK_00710365;
  iStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_24;
  puVar4 = &UNK_0071037c;
  puVar3 = &uStack_10;
  cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&uStack_8,&uStack_14,puVar3,&uStack_c);
  bVar2 = cVar1 == '\0';
  if (!bVar2) {
    *(undefined1 *)(param_1 + 0x381) = 1;
    FUN_00404c90(uStack_14,&UNK_00710388);
    if (!bVar2) {
      FUN_00404c90(uStack_14,&UNK_00710394);
      if (!bVar2) {
        FUN_00404c90(uStack_14,"HTE-BOM");
        if (!bVar2) {
          FUN_00404c90(uStack_14,&UNK_007103b4);
          if (!bVar2) {
            FUN_00404c90(uStack_14,&UNK_007103c4);
            if (!bVar2) {
              *(undefined1 *)(param_1 + 0x381) = 0;
            }
          }
        }
      }
    }
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x368),uStack_8);
    FUN_004048e8(param_1 + 0x37c,uStack_14);
  }
  *in_FS_OFFSET = (int)puVar3;
  FUN_004048b8(&uStack_14,4,puVar4,&UNK_0071036c);
  return;
}

