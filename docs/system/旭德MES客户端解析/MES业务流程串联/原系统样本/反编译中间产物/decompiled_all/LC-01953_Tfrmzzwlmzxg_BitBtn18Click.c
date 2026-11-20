
void BitBtn18Click(int param_1)

{
  char cVar1;
  int *in_FS_OFFSET;
  undefined4 *puVar2;
  undefined1 *puVar3;
  int iStack_1c;
  undefined1 *puStack_18;
  undefined1 *puStack_14;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_14 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  puStack_18 = &LAB_00800fea;
  iStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_1c;
  puVar3 = &LAB_00801000;
  puVar2 = &uStack_c;
  cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,param_1 + 0x884,param_1 + 0x848,puVar2,
                       &uStack_8);
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x444),*(undefined4 *)(param_1 + 0x884));
    FUN_007fce3c(param_1,0);
  }
  *in_FS_OFFSET = (int)puVar2;
  FUN_004048b8(&uStack_c,2,puVar3,&LAB_00800ff1);
  return;
}

